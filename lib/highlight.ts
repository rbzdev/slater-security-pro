import React from 'react';

/**
 * Highlights matching text with a colored span
 * @param text - The text to highlight
 * @param search - The search term to highlight
 * @returns JSX with highlighted parts or plain text
 */
export const highlightText = (text: string, search: string) => {
    if (!search) return text;

    const parts = text.split(new RegExp(`(${search})`, 'gi'));
    return parts.map((part, index) =>
        part.toLowerCase() === search.toLowerCase() ? (
            React.createElement('span', {
                key: index,
                className: "bg-primary/80 dark:bg-primary/50 text-white font-semibold  "
            }, part)
        ) : (
            React.createElement('span', {
                key: index
            }, part)
        )
    );
};
