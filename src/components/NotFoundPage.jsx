import { Helmet } from 'react-helmet-async';
import { ArrowLeftIcon } from './Icons';
import { Button } from './UI';

export default function NotFoundPage({ onHome }) {
  return (
    <div className="flex-1 flex items-center justify-center bg-paper-bg px-6 py-20">
      <Helmet>
        <title>Page Not Found - ThinkNest</title>
      </Helmet>

      <div className="max-w-md w-full text-center">
        <div className="tn-label justify-center mb-4">
          <span className="tn-rule" />
          <span className="font-mono">404</span>
        </div>
        <h1 className="tn-heading text-3xl sm:text-4xl mb-3">
          This page could not be found
        </h1>
        <p className="text-sm sm:text-base text-paper-secondary leading-relaxed mb-8">
          The article or section you requested may have moved or the address may be incorrect.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            variant="primary"
            onClick={() => {
              if (onHome) onHome();
              else window.location.hash = '#/';
            }}
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span>Back to home</span>
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              window.location.hash = '#/contact';
            }}
          >
            Contact editors
          </Button>
        </div>
      </div>
    </div>
  );
}
