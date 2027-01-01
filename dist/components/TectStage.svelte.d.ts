import type { Component } from "svelte";
import type { TectStageProps } from "../core/svelteComponentProps.js";

export type { TectStageProps };

/** 地図・2D/3D Canvas・映像ビューアなどの背面 100% ステージ上に、最大 8 箇所の HUD（ヘッドアップディスプレイ）オーバーレイを重ねるステージコンテナです。HUD の余白部分はポインタ操作を透過するため、背面のパンやズーム操作を妨げません。 */
declare const TectStage: Component<TectStageProps>;
export default TectStage;
