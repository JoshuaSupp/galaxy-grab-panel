export interface SimpleMessage {
  type: string;
  data: any;
}

export interface SimpleIframeConfig {
  allowedOrigins: string[];
  targetOrigin?: string;
}

export interface IframeMessageHandler {
  (data: any, origin: string): void;
}

export class SimpleIframeService {
  private static instance: SimpleIframeService;
  private config: SimpleIframeConfig;
  private messageHandlers: Map<string, IframeMessageHandler[]> = new Map();
  private messageListener: ((event: MessageEvent) => void) | null = null;

  private constructor(config: SimpleIframeConfig) {
    this.config = config;
    this.setupMessageListener();
  }

  public static getInstance(config?: SimpleIframeConfig): SimpleIframeService {
    if (!SimpleIframeService.instance) {
      if (!config) {
        throw new Error('SimpleIframeService requires configuration for initialization');
      }
      SimpleIframeService.instance = new SimpleIframeService(config);
    }
    return SimpleIframeService.instance;
  }

  /**
   * Setup message listener for iframe communication
   */
  private setupMessageListener(): void {
    this.messageListener = (event: MessageEvent) => {
      const validation = this.validateMessage(event);
      if (validation.isValid && validation.data) {
        this.handleValidatedMessage(validation.data, event.origin);
      }
    };

    window.addEventListener('message', this.messageListener);
  }

  /**
   * Handle validated messages and route to appropriate handlers
   */
  private handleValidatedMessage(data: any, origin: string): void {
    if (data && typeof data === 'object' && data.type) {
      const handlers = this.messageHandlers.get(data.type);
      if (handlers) {
        handlers.forEach(handler => {
          try {
            handler(data, origin);
          } catch (error) {
            console.error(`Error in message handler for type ${data.type}:`, error);
          }
        });
      }
    }
  }

  /**
   * Register a message handler for a specific message type
   */
  public onMessage(messageType: string, handler: IframeMessageHandler): void {
    if (!this.messageHandlers.has(messageType)) {
      this.messageHandlers.set(messageType, []);
    }
    this.messageHandlers.get(messageType)!.push(handler);
  }

  /**
   * Send message to iframe
   */
  public sendToIframeService(iframe: HTMLIFrameElement, data: any, targetOrigin?: string): void {
    if (!iframe.contentWindow) {
      console.error('Iframe contentWindow is not available');
      return;
    }
    const origin = targetOrigin || this.config.targetOrigin || '*';
    const message: SimpleMessage = {
      type: data.type,
      data: data.data 
    };
    iframe.contentWindow.postMessage(message, origin);
  }

  /**
   * Validate incoming message
   */
  public validateMessage(event: MessageEvent): { isValid: boolean; data?: any; error?: string } {
    // Only validate origin - parent/child validation
    // if (!this.validateOrigin(event.origin)) {
    //   return { isValid: false, error: `Unauthorized origin: ${event.origin}` };
    // }

    // Basic message structure check
    if (!event.data || typeof event.data !== 'object' || !event.data.type) {
      return { isValid: false, error: 'Invalid message structure' };
    }

    return { isValid: true, data: event.data };
  }

  /**
   * Validate message origin - parent/child relationship
   */
  private validateOrigin(origin: string): boolean {
    return this.config.allowedOrigins.includes(origin) || 
           origin === window.location.origin ||
           this.config.allowedOrigins.includes('*');
  }

  /**
   * Update configuration
   */
  public updateConfig(newConfig: Partial<SimpleIframeConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Get registered message types
   */
  public getRegisteredMessageTypes(): string[] {
    return Array.from(this.messageHandlers.keys());
  }

  /**
   * Cleanup resources
   */
  public destroy(): void {
    if (this.messageListener) {
      window.removeEventListener('message', this.messageListener);
      this.messageListener = null;
    }
    this.messageHandlers.clear();
  }
}