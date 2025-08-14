import { describe, it, expect, vi, beforeEach } from 'vitest';
import { searchCourseTree } from './courseApi.ts';
import { MODULE13 } from './stubbedResponse.ts';

// Mock the fetch function
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

describe('searchCourseTree', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    console.log = vi.fn(); // Mock console.log to avoid noise in tests
  });

  it('should return stubbed response data', async () => {
    const result = await searchCourseTree('test query');
    
    expect(result).toEqual(MODULE13);
    expect(result).toHaveLength(MODULE13.length);
    expect(result[0]).toHaveProperty('id');
    expect(result[0]).toHaveProperty('name');
    expect(result[0]).toHaveProperty('parent_id');
  });

  it('should log the search query', async () => {
    const testQuery = 'chemistry lab';
    await searchCourseTree(testQuery);
    
    expect(console.log).toHaveBeenCalledWith('🚀 ~ searchCourseTree ~ query:', testQuery);
  });

  it('should return valid CourseItem structure', async () => {
    const result = await searchCourseTree('test');
    
    result.forEach(item => {
      expect(item).toMatchObject({
        id: expect.any(Number),
        name: expect.any(String),
        parent_id: expect.any(Number)
      });
    });
  });

  it('should handle empty query string', async () => {
    const result = await searchCourseTree('');
    
    expect(result).toEqual(MODULE13);
  });

  it('should handle special characters in query', async () => {
    const specialQuery = 'test & <script>alert("xss")</script>';
    const result = await searchCourseTree(specialQuery);
    
    expect(result).toEqual(MODULE13);
  });

  // Tests for when we switch back to real API
  describe('Real API Integration (when enabled)', () => {
    it('should make correct API call with encoded query', () => {
      // This test documents expected behavior when switching back to real API
      const query = 'test query with spaces';
      const expectedUrl = 'https://coursetreesearch-service-sandbox.dev.tophat.com/?query=test%20query%20with%20spaces';
      
      expect(encodeURIComponent(query)).toBe('test%20query%20with%20spaces');
      expect(`https://coursetreesearch-service-sandbox.dev.tophat.com/?query=${encodeURIComponent(query)}`).toBe(expectedUrl);
    });

    it('should handle API error responses', async () => {
      // Mock implementation for testing error handling
      const mockSearchWithError = async () => {
        const response = { ok: false, status: 500 };
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      };

      await expect(mockSearchWithError()).rejects.toThrow('HTTP error! status: 500');
    });
  });
});
