import { processSteps } from '../data';

export default function ProcessScreen({ index, active }) {
    const step = processSteps[index];
    return (
        <div className={active ? 'lp-screen is-active' : 'lp-screen'} aria-hidden={!active}>
            <img src={step.image} alt={step.alt} width="2160" height="1350" loading="lazy" decoding="async" draggable="false" />
        </div>
    );
}
