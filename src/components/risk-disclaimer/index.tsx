import clsx from 'clsx';
import { RISK_DISCLAIMER } from '@/constants/risk-disclaimer';
import './risk-disclaimer.scss';

// translate='no' keeps the browser's own page translation off it too.
const RiskDisclaimer = ({ className }: { className?: string }) => (
    <p className={clsx('risk-disclaimer', 'notranslate', className)} lang='en' dir='ltr' translate='no'>
        {RISK_DISCLAIMER}
    </p>
);

export default RiskDisclaimer;
