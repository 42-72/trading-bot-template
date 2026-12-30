import { webcrypto } from 'crypto';
import { TextEncoder } from 'util';
import brandConfig from '../../../../../../brand.config.json';
import { generateOAuthURL, getSignupReferralParams } from '../config';

const getParams = async (prompt?: string) => new URL(await generateOAuthURL(prompt)).searchParams;

describe('generateOAuthURL', () => {
    const client_id = process.env.CLIENT_ID;

    beforeAll(() => {
        Object.defineProperty(window, 'crypto', { configurable: true, value: webcrypto });
        Object.defineProperty(window, 'TextEncoder', { configurable: true, value: TextEncoder });
    });

    beforeEach(() => {
        process.env.CLIENT_ID = 'test-client';
    });

    afterAll(() => {
        if (client_id === undefined) delete process.env.CLIENT_ID;
        else process.env.CLIENT_ID = client_id;
    });

    it('sign up carries the referral code exactly once, and prompt=registration', async () => {
        const url = await generateOAuthURL('registration');
        expect(url.match(/[?&]t=KVLSPLNDB6U5(?=&|$)/g)).toHaveLength(1);
        const params = new URL(url).searchParams;
        expect(params.getAll('t')).toEqual(['KVLSPLNDB6U5']);
        expect(params.getAll('prompt')).toEqual(['registration']);
    });

    it('log in carries neither', async () => {
        const url = await generateOAuthURL();
        expect(url).toContain('client_id=test-client');
        expect(url).not.toContain('KVLSPLNDB6U5');
        const params = new URL(url).searchParams;
        ['t', 'prompt', 'utm_source', 'utm_campaign', 'utm_medium'].forEach(name =>
            expect(params.has(name)).toBe(false)
        );
    });

    it('any other prompt carries no referral code', async () => {
        expect((await getParams('login')).has('t')).toBe(false);
    });

    it('changes nothing else: sign up is the log in URL plus prompt and t', async () => {
        const login = await getParams();
        const signup = await getParams('registration');
        expect([...signup.keys()].filter(name => !login.has(name)).sort()).toEqual(['prompt', 't']);
        ['scope', 'response_type', 'client_id', 'redirect_uri', 'code_challenge_method', 'app_id'].forEach(name =>
            expect(signup.get(name)).toBe(login.get(name))
        );
    });
});

describe('getSignupReferralParams', () => {
    it('leaves the empty utm fields out', () => {
        expect(brandConfig.platform.signup_referral).toEqual({ t: 'KVLSPLNDB6U5', utm_source: '', utm_campaign: '' });
        expect(getSignupReferralParams()).toBe('t=KVLSPLNDB6U5');
    });

    it('sends both utm fields with utm_medium=affiliate once they are filled in', () => {
        expect(getSignupReferralParams({ t: 'CODE', utm_source: 'CU1', utm_campaign: 'my bots' })).toBe(
            't=CODE&utm_source=CU1&utm_campaign=my+bots&utm_medium=affiliate'
        );
    });

    it('sends a single filled utm field without utm_medium', () => {
        expect(getSignupReferralParams({ t: 'CODE', utm_source: 'CU1', utm_campaign: '' })).toBe(
            't=CODE&utm_source=CU1'
        );
    });
});
