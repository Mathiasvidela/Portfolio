import { Fragment } from 'react';

// Keep natural word wrapping and a single accessible name in either language.
export default function MotionTitle({ as: Tag = 'h2', lines, children, ...props }) {
    const content = lines ?? [children];
    return (
        <Tag {...props} data-title-reveal aria-label={props['aria-label'] ?? content.join(' ')}>
            {content.map((line, lineIndex) => (
                <span key={lineIndex} className={lines ? 'block' : undefined} data-title-line={lines ? lineIndex : undefined} aria-hidden="true">
                    {line.split(' ').map((word, index) => (
                        <Fragment key={`${word}-${index}`}>
                            {index > 0 && ' '}
                            <span className="motion-word-mask"><span data-title-word>{word}</span></span>
                        </Fragment>
                    ))}
                </span>
            ))}
        </Tag>
    );
}
