import type { Preview } from '@storybook/angular'
import { setCompodocJson } from "@storybook/addon-docs/angular";
import docJson from "../documentation.json";
setCompodocJson(docJson);

// Import global styles including custom Material theme
import '!style-loader!css-loader!sass-loader!../src/styles/theme/material-theme.scss';
import '!style-loader!css-loader!sass-loader!../src/styles.scss';

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
    // Configure a11y addon
    a11y: {
      config: {
        rules: [
          {
            // Disable color-contrast for Material components (they handle it)
            id: 'color-contrast',
            enabled: false,
          },
        ],
      },
    },
    // Add viewport options
    viewport: {
      viewports: {
        mobile: {
          name: 'Mobile',
          styles: { width: '375px', height: '667px' },
        },
        tablet: {
          name: 'Tablet',
          styles: { width: '768px', height: '1024px' },
        },
        desktop: {
          name: 'Desktop',
          styles: { width: '1440px', height: '900px' },
        },
      },
    },
  },
};

export default preview;