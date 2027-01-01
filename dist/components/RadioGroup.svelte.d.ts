import type { Component } from "svelte";
import type { RadioGroupProps } from "../core/svelteComponentProps.js";

export type { RadioGroupProps };

/** 複数の候補から 1 つを選ぶラジオボタングループです。通常のリスト形式（`variant="standard"`）に加え、アイコン・バッジ・説明文を備えたリッチな選択カード形式（`variant="card"`）を 1 プロパティで切り替えられます。 */
declare const RadioGroup: Component<RadioGroupProps>;
export default RadioGroup;
