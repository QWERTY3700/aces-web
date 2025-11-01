# Contributing to ACES Platform

Thank you for considering contributing to the ACES Platform! This document provides guidelines for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on what is best for the community

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in Issues
2. Use the bug report template
3. Include detailed steps to reproduce
4. Provide environment details

### Suggesting Features

1. Check if the feature has already been suggested
2. Use the feature request template
3. Explain the use case and benefits
4. Include mockups or examples if possible

### Pull Requests

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests and linting
5. Commit with conventional commits
6. Push to your fork
7. Open a Pull Request

## Development Setup

See [README.md](./README.md#development) for detailed setup instructions.

## Coding Standards

- Use TypeScript for all code
- Follow existing code style
- Write meaningful variable and function names
- Add comments for complex logic
- Write tests for new features

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new feature
fix: fix bug
docs: update documentation
style: format code
refactor: refactor code
test: add tests
chore: update build tools
```

## Testing

```bash
# Run tests for all services
cd apps/frontend && npm test
cd apps/backend && npm test
cd apps/worker && npm test
```

## Questions?

Open a Discussion or reach out to maintainers.
