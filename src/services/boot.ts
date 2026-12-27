import '../styles/base.css';
import '../styles/components.css';
import { installDemoPanel } from './demoPanel';

export function boot(opts: { transparent?: boolean } = {}): HTMLElement {
  if (opts.transparent) document.body.classList.add('transparent');
  installDemoPanel();
  return document.getElementById('app')!;
}
