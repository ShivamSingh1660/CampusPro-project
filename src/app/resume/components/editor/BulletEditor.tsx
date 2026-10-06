import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus, X, GripVertical } from 'lucide-react';

interface BulletEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function BulletEditor({ value, onChange, placeholder }: BulletEditorProps) {
  // Parse existing string into bullets on mount/update
  // If value is empty, start with one empty bullet
  const bullets = value ? value.split('\n') : [''];

  const handleBulletChange = (index: number, newValue: string) => {
    const newBullets = [...bullets];
    newBullets[index] = newValue;
    onChange(newBullets.join('\n'));
  };

  const addBullet = () => {
    onChange([...bullets, ''].join('\n'));
  };

  const removeBullet = (index: number) => {
    const newBullets = bullets.filter((_, i) => i !== index);
    if (newBullets.length === 0) {
      newBullets.push(''); // Always keep at least one
    }
    onChange(newBullets.join('\n'));
  };

  const moveBullet = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index > 0) {
      const newBullets = [...bullets];
      [newBullets[index - 1], newBullets[index]] = [newBullets[index], newBullets[index - 1]];
      onChange(newBullets.join('\n'));
    } else if (direction === 'down' && index < bullets.length - 1) {
      const newBullets = [...bullets];
      [newBullets[index + 1], newBullets[index]] = [newBullets[index], newBullets[index + 1]];
      onChange(newBullets.join('\n'));
    }
  };

  return (
    <div className="space-y-2">
      {bullets.map((bullet, index) => (
        <div key={index} className="flex items-start gap-2">
          <div className="flex flex-col gap-1 mt-1 opacity-50 hover:opacity-100 transition-opacity">
            <button 
              type="button"
              onClick={() => moveBullet(index, 'up')}
              disabled={index === 0}
              className="text-muted-foreground disabled:opacity-30 p-0.5"
            >
              <GripVertical className="w-3 h-3" />
            </button>
            <button 
              type="button"
              onClick={() => moveBullet(index, 'down')}
              disabled={index === bullets.length - 1}
              className="text-muted-foreground disabled:opacity-30 p-0.5"
            >
              <GripVertical className="w-3 h-3" />
            </button>
          </div>
          
          <div className="flex-1">
            <textarea
              value={bullet}
              onChange={(e) => handleBulletChange(index, e.target.value)}
              placeholder={placeholder || "Enter description point..."}
              className="w-full min-h-[40px] p-2 text-sm rounded-md bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-y"
              rows={2}
            />
          </div>
          
          <Button 
            type="button"
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-muted-foreground hover:text-error hover:bg-error/10 shrink-0 mt-1"
            onClick={() => removeBullet(index)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      ))}
      <Button 
        type="button"
        variant="outline" 
        size="sm" 
        className="w-full border-dashed mt-2" 
        onClick={addBullet}
      >
        <Plus className="w-4 h-4 mr-2" /> Add Bullet Point
      </Button>
    </div>
  );
}
