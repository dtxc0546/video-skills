import {registerRoot,Composition} from 'remotion';
import {TypeMotion} from './Composition';
import input from '../short.json';
import {Long} from './Long';
import data from '../input.json';
registerRoot(()=> <><Composition id="TypeMotion" component={TypeMotion} defaultProps={input}
 durationInFrames={450} fps={30} width={1920} height={1080}/><Composition id="TypeMotion30" component={Long} defaultProps={data} durationInFrames={900} fps={30} width={1920} height={1080}/></>);