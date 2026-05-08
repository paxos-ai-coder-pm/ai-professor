# Security Best Practices for API Keys and Secrets

## Incident Summary
Your API key was exposed in `.env.local`. The key has been invalidated and replaced with a placeholder. You must generate a new key from the AgentRouter dashboard.

## Immediate Actions Required

1. **Generate New API Key**:
   - Visit: https://agentrouter.ai/dashboard
   - Generate a new API key
   - Update `.env.local` with the new key
   - Test that the application works with the new key

2. **Monitor for Unauthorized Use**:
   - Check AgentRouter dashboard for any suspicious activity
   - Review usage logs for the exposed key period
   - Consider setting up usage alerts if available

## Preventing Future Exposures

### Git Security
- **Never commit `.env*` files** - They are already in `.gitignore`
- **Use `git status` before committing** - Verify no environment files are staged
- **Enable pre-commit hooks** - Consider tools like `pre-commit` to scan for secrets

### Environment Variable Management

#### Local Development
1. **Use `.env.local` for local secrets** - This file is git-ignored
2. **Copy from `.env.example`** - Use the template, never commit actual values
3. **Keep secrets out of source code** - Always use `process.env.VARIABLE_NAME`

#### Team Collaboration
- **Share secrets securely** - Use password managers (1Password, LastPass)
- **Use encrypted secrets** - For CI/CD, use GitHub Secrets, Vercel Environment Variables
- **Rotate keys regularly** - Schedule quarterly key rotation

### Code Security Practices

#### ✅ DO:
```typescript
// Correct: Read from environment variables
const apiKey = process.env.AGENTROUTER_API_KEY;
```

#### ❌ DON'T:
```typescript
// Wrong: Hardcode API keys
const apiKey = "sk-0Z7RwlNdelld3gkxIwCcnnAF5peN4PmsHW4lGoB5spHuxMnZ";

// Wrong: Store in configuration files that get committed
const config = {
  apiKey: "sk-..."
};
```

### Automated Security Scanning

Consider implementing:
- **GitHub Secret Scanning** - Already enabled on GitHub
- **TruffleHog/gitleaks** - Pre-commit hooks to detect secrets
- **.env-checker** - Validate environment files don't contain real secrets

## Emergency Response Plan

If you suspect an API key has been exposed:

1. **Immediately rotate the key** - Generate a new one from the provider dashboard
2. **Update all environments** - Development, staging, production
3. **Check git history** - Use `git log -p -- path/to/file` to see if committed
4. **Force push if necessary** - If secret was committed, rewrite history
5. **Monitor for abuse** - Check provider dashboard for unauthorized usage

## Environment Files Reference

### `.env.example`
- Template file with placeholder values
- Safe to commit to git
- Documents all required environment variables

### `.env.local`
- Local development secrets
- Git-ignored, never committed
- Overrides other `.env` files in development

### `.env.development`, `.env.production`
- Environment-specific configurations
- Git-ignored, managed through deployment platforms

## Deployment Security

### Vercel/Netlify
- Use built-in environment variable management
- Never commit deployment configuration with secrets

### Docker
- Use Docker secrets or environment files mounted at runtime
- Never bake secrets into Docker images

## Regular Maintenance

- **Quarterly**: Rotate all API keys
- **Monthly**: Review `.gitignore` patterns
- **Weekly**: Run secret scanning tools
- **Onboarding**: Train new team members on security practices

## Contact & Support

If you need assistance:
- Review Next.js environment variables documentation
- Consult security best practices for your deployment platform
- Consider professional security audit for production applications