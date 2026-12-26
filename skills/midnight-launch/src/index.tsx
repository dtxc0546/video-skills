import story from '../story.json';
import {Tour} from "./Tour";
import tour from "../tour.json";
import {registerRoot,Composition} from 'remotion';
import {Midnight} from './Composition';
import input from '../short.json';
import {Long} from './Long';
import data from '../input.json';
registerRoot(()=> <><Composition id="MidnightLaunch" component={Midnight} defaultProps={input}
 durationInFrames={450} fps={30} width={1920} height={1080}/><Composition id="MidnightLaunch30" component={Long} defaultProps={data} durationInFrames={900} fps={30} width={1920} height={1080}/><Composition id="Tour30" component={Tour} defaultProps={tour} durationInFrames={900} fps={30} width={1920} height={1080}/><Composition id="Story30" component={Tour} defaultProps={story} durationInFrames={900} fps={30} width={1920} height={1080}/></>);