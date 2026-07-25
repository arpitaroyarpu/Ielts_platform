import { render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import ClientMaterials from './ClientMaterials';
import api from '../api/axios';

vi.mock('../api/axios', () => ({
  default: {
    get: vi.fn(),
  },
}));

describe('ClientMaterials', () => {
  beforeEach(() => {
    api.get.mockReset();
  });

  it('renders active materials from existing API response', async () => {
    api.get.mockResolvedValue({
      data: {
        data: [
          {
            id: '1',
            title: 'IELTS Reading Strategies',
            type: 'pdf',
            category: 'reading',
            description: 'Reading description',
            url: 'https://example.com/reading',
            is_active: true,
          },
        ],
      },
    });

    render(<ClientMaterials />);

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/student/materials', {
        params: {},
      });
    });

    expect(await screen.findByText('IELTS Reading Strategies')).toBeInTheDocument();
  });

  it('does not render inactive materials', async () => {
    api.get.mockResolvedValue({
      data: {
        data: [
          {
            id: '1',
            title: 'Inactive material',
            type: 'pdf',
            category: 'reading',
            description: 'Hidden',
            url: 'https://example.com/hidden',
            is_active: false,
          },
        ],
      },
    });

    render(<ClientMaterials />);

    await waitFor(() => {
      expect(api.get).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(screen.queryByText('Inactive material')).not.toBeInTheDocument();
    });
  });
});
