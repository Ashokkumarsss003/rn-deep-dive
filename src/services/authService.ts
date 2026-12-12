import { DEMO_ADMIN_PIN } from '../utils/constants';

export const verifyPin = (pin: string): boolean => pin === DEMO_ADMIN_PIN;