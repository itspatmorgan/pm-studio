import { Button } from './components/button';
import { Icon } from './components/icon';
import { IconButton } from './components/icon-button';
import { Switch } from './components/switch';
import { Tab, TabList, Tabs } from './components/tabs';

// Material 3 on its card in Systems: one small screen, with its color roles doing their work.
export default function Cover() {
  return (
    <div className="flex h-full flex-col bg-surface-container text-on-surface">
      <div className="flex items-center justify-between pt-5 pr-5 pl-7">
        <p className="text-headline-medium">Material 3</p>
        <div className="flex gap-1">
          <IconButton icon="search" label="Search" />
          <IconButton variant="tonal" icon="palette" label="Change colors" />
        </div>
      </div>
      <Tabs defaultValue="color" className="mt-1">
        <TabList>
          <Tab value="color">Color</Tab>
          <Tab value="type">Type</Tab>
          <Tab value="shape">Shape</Tab>
        </TabList>
      </Tabs>
      <div className="flex flex-1 flex-col justify-between px-7 pt-5 pb-7">
        <div className="flex items-center gap-4 rounded-lg bg-primary-container px-5 py-4 text-on-primary-container">
          <Icon name="light_mode" />
          <span className="flex-1 text-title-medium">Dynamic color</span>
          <Switch aria-label="Dynamic color" defaultChecked />
        </div>
        <div className="flex gap-3">
          <Button icon="add">Create</Button>
          <Button variant="tonal">Preview</Button>
          <Button variant="outlined">Share</Button>
        </div>
      </div>
    </div>
  );
}
