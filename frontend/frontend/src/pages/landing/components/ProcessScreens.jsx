import { processSteps } from '../data';
import useTheme from '../../../theme/useTheme';

export default function ProcessScreen({ index, active }) {
    const step = processSteps[index];
    const [theme] = useTheme();
    const src = theme === 'dark' ? step.imageDark : step.image;
    return (
        <div className={active ? 'lp-screen is-active' : 'lp-screen'} aria-hidden={!active}>
            <img src={src} alt={step.alt} width="2160" height="1350" loading="lazy" decoding="async" draggable="false" />
        </div>
    );
}
