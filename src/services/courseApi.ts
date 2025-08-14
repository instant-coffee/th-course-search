import type { CourseItem } from '../types.ts';
import { RESPONSE } from './stubbedResponse.ts';

// const API_BASE_URL = 'https://coursetreesearch-service-sandbox.dev.tophat.com';

export async function searchCourseTree(query: string): Promise<CourseItem[]> {
  console.log("🚀 ~ searchCourseTree ~ query:", query);
  
  // Return stubbed data for debugging
  return RESPONSE;
  
  // Uncomment below to use real API
//   const response = await fetch(`${API_BASE_URL}/?query=${encodeURIComponent(query)}`);
  
//   if (!response.ok) {
//     throw new Error(`HTTP error! status: ${response.status}`);
//   }
  
//   const data = await response.json();
//   console.log("🚀 ~ searchCourseTree ~ data:", data)
//   return data || [];
}
