import * as THREE from 'three';

export class AudioManager {
    constructor(camera) {
        this.listener = new THREE.AudioListener();
        camera.add(this.listener);

        this.loader = new THREE.AudioLoader();
        this.sounds = {};

        this.activeSources = new Set();
    }

    
    load(
        name,
        path,
        loop = false,
        volume = 1,
        ranges = [],
        refDistance = 5,
        maxDistance = 30
    ) {
        const sound = new THREE.Audio(this.listener);

        this.sounds[name] = {
            sound,
            loop,
            volume,
            ranges,
            refDistance,
            maxDistance
        };

        return new Promise((resolve, reject) => {
            this.loader.load(
                path,
                (buffer) => {
                    sound.setBuffer(buffer);
                    sound.setLoop(loop);
                    sound.setVolume(volume);

                    console.log(`Áudio carregado: ${name}`);

                    resolve(sound);
                },
                undefined,
                (error) => {
                    console.error(`Falha ao carregar: ${name}`);
                    console.error(`Caminho: ${path}`, error);

                    reject(error);
                }
            );
        });
    }


    play(name, options = {}) {

        const data = this.sounds[name];

        if (!data || !data.sound.buffer) 
            return;

        const { sound, ranges } = data;

        if (sound.isPlaying) 
            sound.stop()

        let start = 0;
        let duration = sound.buffer.duration;


        // se eu tiver varios intervalos possíveis de sons
        if (ranges.length > 0) {
            const range = ranges[
                Math.floor(Math.random() * ranges.length)
            ];

            start = range[0];
            duration = range[1] - range[0];
        }


        // opções de personalziação
        const {
            pitch = 1,
            fadeIn = 0,
            fadeOut = 0
        } = options;

        const context = sound.context;
        const source = context.createBufferSource();
        const gain = context.createGain();

        this.activeSources.add(source);

        source.onended = () => {
            this.activeSources.delete(source);
        };

        source.buffer = sound.buffer;
        source.playbackRate.value = pitch;

        gain.gain.setValueAtTime(
            fadeIn > 0 ? 0 : sound.getVolume(),
            context.currentTime
        );

        if (fadeIn > 0) {
            gain.gain.linearRampToValueAtTime(
                sound.getVolume(),
                context.currentTime + fadeIn
            );
        }

        if (fadeOut > 0) {
            const endTime = context.currentTime + duration / pitch;
            const fadeStart = Math.max(
                context.currentTime,
                endTime - fadeOut
            );

            gain.gain.setValueAtTime(
                sound.getVolume(),
                fadeStart
            );

            gain.gain.linearRampToValueAtTime(0, endTime);
        }

        source.connect(gain);
        gain.connect(sound.getOutput());

        source.start(0, start, duration);
    }

    stop(name) {
        const sound = this.sounds[name];

        if (sound && sound.isPlaying) {
            sound.stop();
        }
    }

    createPositional(name, object) {
        const data = this.sounds[name];

        if (!data || !data.sound.buffer) {
            console.warn(`Áudio não disponível: ${name}`);
            return null;
        }

        if (!object || typeof object.add !== 'function') {
            console.error(`Objeto inválido para áudio posicional: ${name}`);
            return null;
        }

        const { sound, ranges, loop } = data;

        const positional = new THREE.PositionalAudio(this.listener);

        positional.setRefDistance(data.refDistance);
        positional.setRolloffFactor(2);
        positional.setDistanceModel('exponential');
        positional.setMaxDistance(data.maxDistance);
        positional.setVolume(sound.getVolume());

        object.add(positional);

        const range = ranges.length > 0
            ? ranges[Math.floor(Math.random() * ranges.length)]
            : [0, sound.buffer.duration];

        const [start, end] = range;

        if (start < 0 || end <= start || end > sound.buffer.duration) {
            console.error(`Intervalo inválido para o áudio: ${name}`);
            object.remove(positional);
            return null;
        }

        const source = sound.context.createBufferSource();

        source.buffer = sound.buffer;
        source.loop = loop;

        if (loop) {
            source.loopStart = start;
            source.loopEnd = end;
        }

        this.activeSources.add(source);

        source.onended = () => {
            this.activeSources.delete(source);
        };

        positional.setNodeSource(source);
        positional.userData.source = source;

        if (loop) {
            source.start(0, start);
        } else {
            source.start(0, start, end - start);
        }

        return positional;
    }

    stopPositional(positional) {
        if (!positional) return;

        const source = positional.userData.source;

        if (source) {
            try {
                source.stop();
            } catch (error) {
                // Fonte já interrompida.
            }

            this.activeSources.delete(source);
            positional.userData.source = null;
        }

        positional.disconnect();
    }

    clear() {
        // Interrompe todas as fontes de áudio criadas.
        this.activeSources.forEach(source => {
            try {
                source.stop();
            } catch (error) {
                // Fonte já interrompida.
            }
        });

        this.activeSources.clear();

        // Interrompe também os THREE.Audio convencionais.
        Object.values(this.sounds).forEach(({ sound }) => {
            if (sound.isPlaying) {
                sound.stop();
            }
        });
    }

}