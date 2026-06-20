import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Info,
  Star,
  Heart,
  Zap,
  TrendingUp
} from 'lucide-react';

export const ShowcasePage: React.FC = () => {
  const [count, setCount] = useState(0);

  return (
    <div className="space-y-6 text-left px-2 sm:px-0">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-heading font-extrabold text-stone-950 tracking-tight">
          Component Showcase
        </h2>
        <p className="text-sm text-stone-500 mt-1">
          A collection of reusable UI components used throughout ByteCRM.
        </p>
      </div>

      {/* Buttons Section */}
      <Card>
        <CardHeader>
          <CardTitle>Buttons</CardTitle>
          <p className="text-xs text-stone-400 font-medium mt-0.5">
            Various button styles and states
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Button variant="primary">Primary Button</Button>
            <Button variant="secondary">Secondary Button</Button>
            <Button variant="ghost">Ghost Button</Button>
            <Button variant="danger">Danger Button</Button>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <Button size="sm">Small Button</Button>
            <Button size="md">Medium Button</Button>
            <Button size="lg">Large Button</Button>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button disabled>Disabled Button</Button>
            <Button onClick={() => setCount(count + 1)}>
              Clicked {count} times
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Badges Section */}
      <Card>
        <CardHeader>
          <CardTitle>Badges</CardTitle>
          <p className="text-xs text-stone-400 font-medium mt-0.5">
            Status indicators and labels
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Badge variant="gray">Gray</Badge>
            <Badge variant="blue">Blue</Badge>
            <Badge variant="green">Green</Badge>
            <Badge variant="amber">Amber</Badge>
            <Badge variant="red">Red</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Cards Section */}
      <Card>
        <CardHeader>
          <CardTitle>Cards</CardTitle>
          <p className="text-xs text-stone-400 font-medium mt-0.5">
            Container components for content
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-gradient-to-br from-orange-50 to-white">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-orange-100 text-orange-600">
                    <Star className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-stone-500 font-medium">Featured</p>
                    <p className="text-lg font-bold text-stone-900">Card Style 1</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-white">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                    <Heart className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-stone-500 font-medium">Popular</p>
                    <p className="text-lg font-bold text-stone-900">Card Style 2</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-white">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-stone-500 font-medium">Trending</p>
                    <p className="text-lg font-bold text-stone-900">Card Style 3</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Icons Section */}
      <Card>
        <CardHeader>
          <CardTitle>Icons</CardTitle>
          <p className="text-xs text-stone-400 font-medium mt-0.5">
            Lucide React icons used in the application
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-stone-50 transition-colors">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <span className="text-xs text-stone-600">CheckCircle</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-stone-50 transition-colors">
              <XCircle className="w-6 h-6 text-red-600" />
              <span className="text-xs text-stone-600">XCircle</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-stone-50 transition-colors">
              <AlertCircle className="w-6 h-6 text-amber-600" />
              <span className="text-xs text-stone-600">AlertCircle</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-stone-50 transition-colors">
              <Info className="w-6 h-6 text-blue-600" />
              <span className="text-xs text-stone-600">Info</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-stone-50 transition-colors">
              <Star className="w-6 h-6 text-orange-600" />
              <span className="text-xs text-stone-600">Star</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-stone-50 transition-colors">
              <Heart className="w-6 h-6 text-pink-600" />
              <span className="text-xs text-stone-600">Heart</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-stone-50 transition-colors">
              <Zap className="w-6 h-6 text-yellow-600" />
              <span className="text-xs text-stone-600">Zap</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-stone-50 transition-colors">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
              <span className="text-xs text-stone-600">TrendingUp</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Typography Section */}
      <Card>
        <CardHeader>
          <CardTitle>Typography</CardTitle>
          <p className="text-xs text-stone-400 font-medium mt-0.5">
            Text styles and hierarchy
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <h1 className="text-4xl font-heading font-extrabold text-stone-950">
            Heading 1 - Extra Bold
          </h1>
          <h2 className="text-3xl font-heading font-bold text-stone-900">
            Heading 2 - Bold
          </h2>
          <h3 className="text-2xl font-semibold text-stone-800">
            Heading 3 - Semibold
          </h3>
          <h4 className="text-xl font-medium text-stone-700">
            Heading 4 - Medium
          </h4>
          <p className="text-base text-stone-600">
            Body text - Regular paragraph with normal weight and comfortable line height.
          </p>
          <p className="text-sm text-stone-500">
            Small text - Used for secondary information and captions.
          </p>
          <p className="text-xs text-stone-400">
            Extra small text - Used for metadata and timestamps.
          </p>
        </CardContent>
      </Card>

      {/* Color Palette Section */}
      <Card>
        <CardHeader>
          <CardTitle>Color Palette</CardTitle>
          <p className="text-xs text-stone-400 font-medium mt-0.5">
            Brand colors and theme
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="space-y-2">
              <div className="h-20 rounded-lg bg-orange-600 shadow-sm"></div>
              <p className="text-xs font-semibold text-stone-700">Primary Orange</p>
              <p className="text-xs text-stone-500">#ea580c</p>
            </div>
            <div className="space-y-2">
              <div className="h-20 rounded-lg bg-stone-900 shadow-sm"></div>
              <p className="text-xs font-semibold text-stone-700">Stone 900</p>
              <p className="text-xs text-stone-500">#1c1917</p>
            </div>
            <div className="space-y-2">
              <div className="h-20 rounded-lg bg-stone-100 border border-stone-200 shadow-sm"></div>
              <p className="text-xs font-semibold text-stone-700">Stone 100</p>
              <p className="text-xs text-stone-500">#f5f5f4</p>
            </div>
            <div className="space-y-2">
              <div className="h-20 rounded-lg bg-white border border-stone-200 shadow-sm"></div>
              <p className="text-xs font-semibold text-stone-700">White</p>
              <p className="text-xs text-stone-500">#ffffff</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
