import { useDispatch, useSelector } from 'react-redux';

/**
 * Typed Redux Hooks
 * 
 * These hooks provide type safety and better IDE autocomplete
 * when using Redux in your components.
 */

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = useDispatch;
export const useAppSelector = useSelector;

/**
 * Custom hooks for common patterns
 */

// Hook to get dispatch with error handling
export const useAppDispatchWithError = () => {
  const dispatch = useAppDispatch();
  
  return (action) => {
    try {
      return dispatch(action);
    } catch (error) {
      console.error('Dispatch error:', error);
      // You can add error notification here
      throw error;
    }
  };
};
