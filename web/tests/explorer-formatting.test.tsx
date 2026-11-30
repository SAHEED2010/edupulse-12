import { render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CountryExplorerClient } from '@/features/explorer/CountryExplorerClient';

afterEach(cleanup);

describe('Explorer indicator display', () => {
  it('formats counts and percentages using the correct physical units', () => {
    render(<CountryExplorerClient entities={[{
      code: 'NGA',
      name: 'Nigeria',
      entityType: 'country_or_territory',
      oos: { value: 1234567, year: 2019 },
      noFormal: { value: 17.25, year: 2020 },
      lays: { value: 6.123, year: 2020 },
      priority: null
    }]} />);
    expect(screen.getByText('1,234,567')).toBeInTheDocument();
    expect(screen.getByText('17.3%')).toBeInTheDocument();
    expect(screen.getByText('6.12 yrs')).toBeInTheDocument();
  });
});
