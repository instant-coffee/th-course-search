import { useState, memo, useCallback } from 'react';

const navigation = [
  { name: 'Home', href: '/', current: true },
  { name: 'Course Work', href: '/work', current: false },
];

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}

const Navigation = memo(function Navigation() {
  const [currentRoute, setCurrentRoute] = useState('/');

  const handleNavClick = useCallback((href: string) => {
    setCurrentRoute(href);
    // In a real app, this would use React Router or similar
  }, []);

  return (
    <nav className="bg-purple">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-white text-lg">Top Hat University</h1>
            </div>
            <div className="ml-10 flex items-baseline space-x-4">
              {navigation.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleNavClick(item.href)}
                  className={classNames(
                    currentRoute === item.href 
                      ? 'bg-gray-900 text-white' 
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white',
                    'rounded-md px-3 py-2 text-sm font-medium transition-colors'
                  )}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
});

export default Navigation;
