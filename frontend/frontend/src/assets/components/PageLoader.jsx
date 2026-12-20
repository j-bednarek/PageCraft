import { useTranslation } from 'react-i18next';
import './loading.css';

export default function PageLoader() {
    const { t } = useTranslation();
    return <div className="page-loader" role="progressbar" aria-label={t('loadingPage')} />;
}
