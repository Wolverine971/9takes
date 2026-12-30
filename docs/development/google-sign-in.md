<!-- docs/development/google-sign-in.md -->

# Google sign-in for 9takes

Both [Log in](https://9takes.com/login) and [Sign up](https://9takes.com/register) use the same Google client. Leave `GOOGLE_AUTH_ORIGIN` unset until the provider and the site's return URL are ready. Email sign-in works independently.

## Before turning it on

1. Make sure the database has the [private profile defaults](../../supabase/migrations/20261230052234_google_private_profile_defaults.sql). Google names and photos belong to the sign-in identity. The signup trigger leaves them off the public profile.
2. Deploy the [privacy page](https://9takes.com/posting-and-privacy#google) and the callback route with the button hidden. Check the privacy link from the homepage footer.
3. Open [Google Auth Platform](https://console.cloud.google.com/auth/branding) with the 9takes owner. Check the project's existing brand and clients before editing. Use the 9takes brand only in a project dedicated to 9takes.

| Google setting                     | Value                                                                  |
| ---------------------------------- | ---------------------------------------------------------------------- |
| App name                           | `9takes`                                                               |
| App logo                           | [Nine masks, 512 px](../../static/brand/9takes-nine-mask-logo-512.png) |
| Home page                          | `https://9takes.com/`                                                  |
| Privacy policy                     | `https://9takes.com/posting-and-privacy`                               |
| Authorized domain                  | `9takes.com`                                                           |
| User support and developer contact | Use the verified 9takes mailbox                                        |
| Audience                           | External, start with a test account                                    |
| Scopes                             | `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`       |
| Client type                        | Web application                                                        |
| Authorized JavaScript origin       | `https://9takes.com`                                                   |
| Google redirects to Supabase       | `https://nhjjzcsnmyotyhykbajc.supabase.co/auth/v1/callback`            |
| Supabase redirects to 9takes       | `https://9takes.com/auth/google/callback`                              |

In [Supabase Providers](https://supabase.com/dashboard/project/nhjjzcsnmyotyhykbajc/auth/providers), put the web client ID and secret in Google, keep nonce checks on and require email. Keep credentials out of the repository and Vercel. Check the exact 9takes callback in [URL Configuration](https://supabase.com/dashboard/project/nhjjzcsnmyotyhykbajc/auth/url-configuration).

## Test and launch

- For a private preview, allow only that deployment's exact `/auth/google/callback` URL in Supabase. Set `GOOGLE_AUTH_ORIGIN` to the preview origin without a trailing slash. Remove the temporary URL after testing.
- Test a new Google account with an optional type. Expect one welcome, no password prompt, and a return to `/questions`. Check that the public profile has no Google name or photo.
- Return with the same account, then try an existing confirmed email account with a matching Google address. Check the same profile, type and takes remain, with no duplicate welcome. Test `/login?returnTo=%2Faccount`, cancellation and email sign-in.
- Check Google's brand verification and audience status before opening access to everyone. Set `GOOGLE_AUTH_ORIGIN=https://9takes.com` for production and deploy. To hide the button, unset it and redeploy.

[Supabase's Google setup](https://supabase.com/docs/guides/auth/social-login/auth-google) covers both redirects. [Google's branding guide](https://developers.google.com/identity/branding-guidelines) provides the button artwork. The button uses the light web mark and a locally hosted subset of Google Sans Medium for its two labels.
