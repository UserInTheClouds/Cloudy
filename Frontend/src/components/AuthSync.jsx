import { useEffect } from 'react';
import { useUser } from '@clerk/clerk-react';
import { useDispatch } from 'react-redux';
import { loginSuccess, logout } from '../store/slices/authSlice';

export default function AuthSync() {
  const { isLoaded, isSignedIn, user } = useUser();
  const dispatch = useDispatch();

  useEffect(() => {
    if (isLoaded) {
      if (isSignedIn && user) {
        const userData = {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.primaryEmailAddress?.emailAddress,
        };
        dispatch(loginSuccess(userData));
      } else {
        dispatch(logout());
      }
    }
  }, [isLoaded, isSignedIn, user, dispatch]);

  return null;
}
