import type { Component } from "svelte";
import type { TectStageProps } from "../core/svelteComponentProps.js";

export type { TectStageProps };

/** 背面 100% ステージ（地図・Canvas・3D）と 9 セルのポインタ透過 HUD グリッドを重ねるステージ基盤 */
declare const TectStage: Component<TectStageProps>;
export default TectStage;
