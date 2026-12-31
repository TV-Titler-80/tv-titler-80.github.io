# TV Titler 80 release notes

## 1.0.0

First stable release. Projects saved with 1.0.0 Beta 1 open in the same format.

- **Layer editing.** Clicking another title in the preview or selecting its clip on the timeline now commits the current edit to the original layer. Selecting a layer no longer copies text into it or adds a spurious undo step.
- **Text and motion.** Three alignment buttons replace the menu in **Text**. Under **Motion**, choose **Still** or one of four labelled directions. The controls have English and Polish tooltips and accessible names.
- **Betacam SP and SP copy.** Most major dropouts now last one output frame. Compensated lines repeat the brightness of a single scan line while retaining the underlying colour. The size control can produce taller bands at its upper end. Softness affects the band edges and exposed noise.

Saved projects with major Betacam dropouts keep their event start times. Their appearance and duration can change when rendered again. Minor dropouts and the VHS and S-VHS models are unchanged.

See the [editor guide](README.md), [signal model](SIGNAL.md) and [release checks](tests/README.md).
