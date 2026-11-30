import { config } from '@/core/config';
import { mc, StyleProps } from '@/styles';
import { TestIdProps } from '@/utils';
import React, { FC } from 'react';

interface Props extends StyleProps, TestIdProps {}

export const PageFooter: FC<Props> = ({ testId, className, style }) => {
  const year = new Date().getFullYear();
  return (
    <footer
      data-testid={testId}
      className={mc('flex flex-wrap justify-center gap-x-2 gap-y-1', 'text-center text-xs text-muted', className)}
      style={style}
    >
      <span>
        {`© ${year} `}
        <a className="text-soft-ink transition-colors hover:text-ink" href="https://qr.husky-dev.me">
          {'QR Toolkit'}
        </a>
      </span>
      <span aria-hidden>{'·'}</span>
      <span>
        {'by '}
        <a className="text-soft-ink transition-colors hover:text-ink" href="https://husky-dev.me" target="_blank" rel="noreferrer">
          {'Husky Dev'}
        </a>
      </span>
      <span aria-hidden>{'·'}</span>
      <span className="font-mono">{`v${config.version}`}</span>
    </footer>
  );
};

export default PageFooter;
