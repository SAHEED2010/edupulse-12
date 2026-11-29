import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { PlannerSimulator } from '@/features/planner/PlannerSimulator';

afterEach(cleanup);

describe('Planner input recovery', () => {
  it('keeps the form editable when an invalid kit size is entered', () => {
    render(<PlannerSimulator />);
    const field = screen.getByLabelText('Books per learner');
    fireEvent.change(field, { target: { value: '0' } });
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByLabelText('Books per learner')).toBe(field);
    fireEvent.change(field, { target: { value: '1' } });
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('Equal-reach savings')).toBeTruthy();
  });

  it('shows zero demand without dividing by zero', () => {
    render(<PlannerSimulator />);
    fireEvent.change(screen.getByLabelText('Target Learners (L)'), { target: { value: '0' } });
    expect(screen.getByText(/target \(not applicable\)/)).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('allows reset after invalid currency input', () => {
    render(<PlannerSimulator />);
    fireEvent.change(screen.getByLabelText('New book cost (NGN)'), { target: { value: '0' } });
    expect(screen.getByRole('alert')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Reset Defaults' }));
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
