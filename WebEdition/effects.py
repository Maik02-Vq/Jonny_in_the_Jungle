"""Original EMS Web Edition effects. No input samples, fixed noise seeds."""
import io
import wave
import numpy as np

RATE = 22050
TAU = 2*np.pi


def render(effect, duration, level):
    t = np.arange(round(duration*RATE))/RATE
    rng = np.random.default_rng(42+len(t))

    def band(lo, hi):
        # Smooth spectral edges keep the noise bursts soft at the top.
        f = np.fft.rfftfreq(len(t), 1/RATE)
        spectrum = np.fft.rfft(rng.standard_normal(len(t)))
        spectrum *= (1-np.exp(-(f/lo)**4))*np.exp(-(f/hi)**4)
        noise = np.fft.irfft(spectrum, n=len(t))
        return noise/noise.std()

    def phase(hz):
        return TAU*np.cumsum(hz)/RATE

    def burst(delay, attack, decay):
        u = np.maximum(0, t-delay)
        return -np.expm1(-u/attack)*np.exp(-u/decay)

    sin = np.sin
    if effect == 'jonny_shoot':
        # Bright crack, descending body, short mechanical return.
        x = 1.45*band(1200, 7700)*burst(0, .0003, .012)
        x += (.72*band(210, 1350)+sin(phase(170+350*np.exp(-t/.008))))*burst(0,.001,.025)
        x += .24*band(650, 3100)*burst(.036,.0007,.009)
        x = np.tanh(x*.88)
    elif effect == 'jonny_treasure':
        # A soft latch and a rising major arpeggio with bell partials.
        x = .38*band(190, 1600)*burst(0,.001,.042)
        x += .55*sin(phase(97+88*np.exp(-t/.045)))*burst(0,.012,.27)
        for i, hz in enumerate((392, 493.88, 587.33, 783.99)):
            u = t-.078*i
            tone = sin(TAU*hz*u)+.23*sin(TAU*hz*2.01*u)+.09*sin(TAU*hz*3.96*u)
            x += tone*burst(.078*i,.004,.205+.055*i)
    elif effect == 'golem_attack_sound':
        # Stone impact, then small hard fragments settling.
        x = sin(phase(64+128*np.exp(-t/.032)))*burst(0,.003,.115)
        x += .75*band(85,540)*burst(.004,.003,.12)
        for delay, gain in ((.035,.9),(.096,.62),(.142,.44),(.224,.28),(.35,.15),(.47,.08)):
            x += gain*band(800,3900)*burst(delay,.0015,.055)
    elif effect == 'duskar_attack_sound':
        # A breathy hunting call with a bent pitch and a fading response.
        p = phase(430+460*np.exp(-((t-.155)/.137)**2)+26*sin(TAU*24*t))
        hiss = band(580,3400)
        x = (.49*sin(p+.33*sin(2*p))+.19*sin(1.48*p)+.29*hiss)*burst(0,.066,.235)
        x += .18*band(900,4800)*burst(.19,.035,.23)
        x += .19*sin(.73*p)*burst(.32,.048,.155)
    elif effect == 'mostrovoltante_attack_sound':
        # Passing wingbeats and a low growl with audible upper harmonics.
        p = phase(52+22*np.exp(-((t-.52)/.38)**2))
        wings = sum(burst(d,.06,.145)*g for d,g in ((0,.45),(.28,1),(.54,.91),(.86,.43),(1.2,.13)))
        x = wings*(sin(p)+.36*sin(2*p)+.18*sin(3*p)+.45*band(70,490)+.09*band(600,2800))
    else:
        raise ValueError(effect)

    tail = min(.085, duration*.33)
    x *= np.sin(np.clip((duration-t)/tail,0,1)*np.pi/2)**2
    x *= min(level/np.sqrt(np.mean(x*x)), .91/np.max(np.abs(x)))
    buf = io.BytesIO()
    with wave.open(buf,'wb') as wav:
        wav.setparams((1,2,RATE,len(t),'NONE','not compressed'))
        wav.writeframes(np.rint(x*32767).astype('<i2').tobytes())
    return buf.getvalue()


# Logical keys remain compatible with the original Python game.
EFFECTS = {
    'jonny_shoot': (.108, .155),
    'jonny_treasure': (1.24, .148),
    'duskar_attack_sound': (.885, .0091),
    'golem_attack_sound': (.78, .102),
    'mostrovoltante_attack_sound': (1.874, .049),
}
