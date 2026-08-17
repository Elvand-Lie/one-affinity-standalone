import React from 'react';
import { render } from '@testing-library/react';
import SafeMarkdown from '../SafeMarkdown';

describe('SafeMarkdown Component', () => {
    it('renders empty when content is empty', () => {
        const { container } = render(<SafeMarkdown content="" />);
        expect(container.firstChild).toBeNull();
    });

    it('renders plain text in paragraph', () => {
        const { getByText } = render(<SafeMarkdown content="Hello world" />);
        expect(getByText('Hello world')).toBeInTheDocument();
    });

    it('renders bold, italic, and inline code correctly', () => {
        const { container } = render(
            <SafeMarkdown content="This is **bold**, *italic*, and `inline code` text." />
        );
        const strong = container.querySelector('strong');
        const em = container.querySelector('em');
        const code = container.querySelector('code');

        expect(strong).toHaveTextContent('bold');
        expect(em).toHaveTextContent('italic');
        expect(code).toHaveTextContent('inline code');
    });

    it('renders headers correctly', () => {
        const markdown = '# Header 1\n## Header 2\n### Header 3';
        const { container } = render(<SafeMarkdown content={markdown} />);

        const h1 = container.querySelector('h1');
        const h2 = container.querySelector('h2');
        const h3 = container.querySelector('h3');

        expect(h1).toHaveTextContent('Header 1');
        expect(h2).toHaveTextContent('Header 2');
        expect(h3).toHaveTextContent('Header 3');
    });

    it('renders bullet lists and numbered lists', () => {
        const markdown = `
- Bullet 1
- Bullet 2

1. Item 1
2. Item 2
`;
        const { container } = render(<SafeMarkdown content={markdown} />);

        const ul = container.querySelector('ul');
        const ol = container.querySelector('ol');

        expect(ul).toBeInTheDocument();
        expect(ol).toBeInTheDocument();
        expect(ul?.querySelectorAll('li')).toHaveLength(2);
        expect(ol?.querySelectorAll('li')).toHaveLength(2);
    });

    it('renders GFM markdown tables with proper headers, rows, and responsive wrapper', () => {
        const tableMarkdown = `
| Section | Description | Timeline |
| :--- | :--- | :--- |
| Section 1.1 | Lead Contact | Within 24 hours |
| Section 6.1 | Claims Response | Within 4 hours |
`;
        const { container } = render(<SafeMarkdown content={tableMarkdown} />);

        const table = container.querySelector('table');
        expect(table).toBeInTheDocument();
        expect(container.querySelectorAll('th')).toHaveLength(3);
        expect(container.querySelectorAll('tbody tr')).toHaveLength(2);
        expect(container.textContent).toContain('Section 1.1');
        expect(container.textContent).toContain('Within 24 hours');
        expect(container.textContent).toContain('Claims Response');
    });

    it('escapes potential raw HTML / XSS payloads harmlessly as plain text', () => {
        const malicious = '<script>alert("xss")</script><img src="x" onerror="alert(1)" />';
        const { container } = render(<SafeMarkdown content={malicious} />);

        // Should not create script or img elements
        expect(container.querySelector('script')).toBeNull();
        expect(container.querySelector('img')).toBeNull();
        // The text is rendered harmlessly
        expect(container.textContent).toContain('<script>alert("xss")</script>');
    });
});
