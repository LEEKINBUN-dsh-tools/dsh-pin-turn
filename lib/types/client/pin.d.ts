type UseChat = (<T>(selector: (snapshot: any) => T) => T) | undefined;
export interface PinActionProps {
    readonly messageId: string;
    readonly sessionId: string;
    readonly useChat?: UseChat;
}
export type Translate = (key: 'mark' | 'unmark' | 'unavailable' | 'remove' | 'removeConfirm' | 'removeFailed') => string;
export declare function createPinAction(t: Translate): ({ messageId, sessionId, useChat }: PinActionProps) => JSX.Element;
export {};
