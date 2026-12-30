// src/lib/server/completeRegistration.ts
import { logger } from '$lib/utils/logger';
import { getSupabaseAdminClient } from './supabaseAdmin';
import { captureRegistrationCompleted } from './posthogCapture';
import {
	safelyEnrollUserInWelcomeSequence,
	safelyProcessWelcomeSequenceEnrollmentNow
} from './welcomeSequenceGuards';

type Registration = {
	userId: string;
	email: string;
	enneagramType: number | null;
	provider?: 'google';
	saveType?: boolean;
};

// Both routes use the same welcome sequence and conversion ID.
export async function completeRegistration({
	userId,
	email,
	enneagramType,
	provider,
	saveType = true
}: Registration) {
	if (enneagramType && saveType) {
		const { error } = await getSupabaseAdminClient()
			.from('profiles')
			.update({ enneagram: String(enneagramType) })
			.eq('id', userId);
		if (error) logger.warn('Failed to save registration Enneagram type', { userId, error });
	}
	const enrollmentId = await safelyEnrollUserInWelcomeSequence({
		userId,
		email,
		onError: (error) =>
			logger.error('Failed to enroll user in welcome sequence', error as Error, { userId })
	});
	await safelyProcessWelcomeSequenceEnrollmentNow({
		enrollmentId,
		onError: (error) =>
			logger.error('Failed to send initial welcome sequence email', error as Error, {
				userId,
				enrollmentId
			})
	});
	await captureRegistrationCompleted({ userId, enneagramType, ...(provider && { provider }) });
}
