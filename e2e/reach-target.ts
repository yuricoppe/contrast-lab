// Runs once before the suite when E2E_BASE_URL is set: if the deployment does
// not serve the app, stop with the reason instead of failing every test on a
// login or challenge page.
export default async function reachTarget() {
  const target = process.env.E2E_BASE_URL ?? ''
  const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
  const response = await fetch(target, {
    redirect: 'manual',
    headers: bypass ? { 'x-vercel-protection-bypass': bypass } : {},
  })
  if (response.ok) return
  const reason =
    response.headers.get('x-vercel-mitigated') === 'challenge'
      ? "Vercel's firewall is challenging requests (Vercel Security Checkpoint)."
      : bypass
        ? 'VERCEL_AUTOMATION_BYPASS_SECRET was refused.'
        : 'The deployment is protected: set VERCEL_AUTOMATION_BYPASS_SECRET.'
  throw new Error(`E2E_BASE_URL ${target} answered ${response.status}. ${reason}`)
}
