import FluidTyping from './FluidTyping';
import { CheckIcon } from './Icons';
import useTheme from '../../../theme/useTheme';
import './account.css';

const lines = [
    'all in one place.',
    'published in one click.',
    'edited whenever you like.',
    'on a plan that fits.',
];

const points = [
    'Edit drafts and publish them when they are ready',
    'Take a page offline with one click',
    'Change your plan or add extra pages',
    'Update your card and download invoices',
];

export default function AccountSection() {
    const [theme] = useTheme();
    return (
        <section id="account" className="lp-account">
            <FluidTyping
                prefix="Your pages, "
                text={lines}
                mode="auto"
                palette="tokens"
                theme="light"
                as="h2"
                textClassName="lp-heading lp-account-heading"
                contentClassName="lp-container lp-account-inner"
            >
                <div className="lp-account-grid">
                    <div>
                        <p className="lp-lead">Your account shows every page you made, which ones are live and how much of your plan you use.</p>
                        <ul className="lp-account-list">
                            {points.map((point) => (
                                <li key={point}><CheckIcon />{point}</li>
                            ))}
                        </ul>
                    </div>
                    <figure className="lp-dash">
                        <img
                            src={theme === 'dark' ? '/landing/account-pages-dark.webp' : '/landing/account-pages.webp'}
                            alt="The My pages tab in the PageCraft account with one published page and two drafts"
                            width="1788"
                            height="1011"
                            loading="lazy"
                        />
                    </figure>
                </div>
            </FluidTyping>
        </section>
    );
}
