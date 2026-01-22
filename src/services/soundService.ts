import { Howl } from 'howler';

export class SoundService {
    private static instance: SoundService;
    private sounds: { [key: string]: Howl } = {};
    private isSoundEnabled: boolean = true;

    private constructor() {
        this.initializeSounds();
        this.loadSettings();
    }

    public static getInstance(): SoundService {
        if (!SoundService.instance) {
            SoundService.instance = new SoundService();
        }
        return SoundService.instance;
    }

    private initializeSounds() {
        //console.log('[SoundService] Initializing sounds...');
        this.sounds['basic_button'] = new Howl({
            src: ['assets/audio/basic_button.mp3'], 
            volume: 0.6,
            preload: true,
            onload: () => console.log('[SoundService] basic_button loaded successfully'),
            onloaderror: (id, error) => console.error('[SoundService] basic_button load error:', id, error),
            onplayerror: (id, error) => {
                console.error('[SoundService] basic_button play error:', id, error);
                this.sounds['basic_button'].once('unlock', () => {
                    this.sounds['basic_button'].play();
                });
            }
        });

        this.sounds['bet_button'] = new Howl({
            src: ['assets/audio/bet_button.mp3'],
            volume: 0.8,
            preload: true,
            onload: () => console.log('[SoundService] bet_button loaded successfully'),
            onloaderror: (id, error) => console.error('[SoundService] bet_button load error:', id, error),
            onplayerror: (id, error) => {
                console.error('[SoundService] bet_button play error:', id, error);
                this.sounds['bet_button'].once('unlock', () => {
                    this.sounds['bet_button'].play();
                });
            }
        });
    }

    private loadSettings() {
        const soundSetting = localStorage.getItem('sound');
        this.isSoundEnabled = soundSetting !== 'false';
       // console.log('[SoundService] Sound enabled:', this.isSoundEnabled);
    }

    public play(soundName: string) {
        // Re-check settings in case they changed in another tab/component
        this.loadSettings();

        if (this.isSoundEnabled && this.sounds[soundName]) {
            //console.log(`[SoundService] Playing ${soundName}`);
            this.sounds[soundName].play();
        } else {
            //console.log(`[SoundService] Not playing ${soundName}. Enabled: ${this.isSoundEnabled}, Sound exists: ${!!this.sounds[soundName]}`);
        }
    }

    public playTabSwitchSound() {
        this.play('basic_button');
    }

    public playBetSound() {
        this.play('bet_button');
    }
}
