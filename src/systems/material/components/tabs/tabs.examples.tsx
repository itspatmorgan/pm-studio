import { Icon } from '../icon';
import { Tab, TabList, TabPanel, Tabs } from './tabs';

export const WithIcons = () => (
  <Tabs defaultValue="day">
    <TabList>
      <Tab value="day" icon={<Icon name="light_mode" />}>
        Day
      </Tab>
      <Tab value="dusk" icon={<Icon name="wb_twilight" />}>
        Dusk
      </Tab>
      <Tab value="night" icon={<Icon name="dark_mode" />}>
        Night
      </Tab>
    </TabList>
    <TabPanel value="day" className="p-4">
      Swifts over the rooftops
    </TabPanel>
    <TabPanel value="dusk" className="p-4">
      Lamps coming on
    </TabPanel>
    <TabPanel value="night" className="p-4">
      A tram in the distance
    </TabPanel>
  </Tabs>
);

export const LabelsOnly = () => (
  <Tabs defaultValue="street">
    <TabList>
      <Tab value="street">Street</Tab>
      <Tab value="tiles">Tiles</Tab>
    </TabList>
  </Tabs>
);
