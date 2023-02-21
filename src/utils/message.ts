import messages from "@resources/config/messages.json";

export const msg = (key: keyof typeof messages, params: Record<string, string | number>): string => {
    const list: Record<string, string | string[]> = messages;
    let message = list[key];

    if (!message) return `Aucun message trouvé (${key})`;

    if (Array.isArray(message)) message = message.join("\n");

    const words = message.match(/\{[^}]+\}/g);

    // if (words) for (let i = 0; i < words.length; i++) message = message.replace(words[i], String(params[i]));
    for (const [key, value] of Object.entries(params)) {
        message = message.replace(`{${key}}`, String(value));
    }

    return message;
}