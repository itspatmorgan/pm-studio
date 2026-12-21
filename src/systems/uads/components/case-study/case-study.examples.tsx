import { HeroRule } from '../sublime';
import { Slide } from './case-study';
import styles from './case-study.module.css';

export const APoint = () => (
  <div className={`${styles.study} w-full`}>
    <div className="cs-page sb">
      <Slide id="bet" title="The agent writes rules that people can read and change" line="Other vendors update a central model. ADÉ writes a rule each team can read, edit and turn off."><HeroRule /></Slide>
    </div>
  </div>
);
