import DefaultTheme from 'vitepress/theme';
import HomeOverview from './HomeOverview.vue';
import FrameworkDiagram from './FrameworkDiagram.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('HomeOverview', HomeOverview);
    app.component('FrameworkDiagram', FrameworkDiagram);
  },
} satisfies typeof DefaultTheme;
