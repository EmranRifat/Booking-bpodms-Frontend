import * as React from "react";
import Moveable, { MoveableManagerInterface, Renderer } from "react-moveable";
import { Editor } from "./editor";


export function getId(el: HTMLElement | SVGElement) {
    return el.getAttribute("data-scena-element-id")!;
}
export function getIds(els: Array<HTMLElement | SVGElement>): string[] {
    return els.map(el => getId(el));
}

interface MoveableManagerProps {
    editor: Editor;
    selectedTargets: Array<HTMLElement | SVGElement>;
    selectedMenu: string;
    verticalGuidelines: number[];
    horizontalGuidelines: number[];
    onDrag: (target: HTMLElement, left: number, top: number) => void;
}
const DimensionViewable = {
    name: "dimensionViewable",
    props: ["dimensionViewable"] as const,
    events: [] as const,  // Define events as an empty array to match the expected type
    render(moveable: MoveableManagerInterface<any, any>, React: Renderer): React.ReactElement {
        // Your custom rendering logic
        return <div>Custom Dimension View</div>;
    },
};
const MoveableManager: React.FC<MoveableManagerProps> = ({
    editor,
    selectedTargets,
    selectedMenu,
    verticalGuidelines,
    horizontalGuidelines,
    onDrag,
}) => {
    const moveableRef = React.useRef<Moveable>(null);

    const updateRect = React.useCallback(() => {
        moveableRef.current?.updateRect();
    }, []);

    React.useEffect(() => {
        updateRect();
    }, [selectedTargets, updateRect]);

    return (
        <Moveable
            ref={moveableRef}
            ables={[DimensionViewable]}
            targets={selectedTargets}
            draggable={true}
            resizable={true}
            throttleResize={1}
            clippable={selectedMenu === "Crop"}
            dragArea={selectedTargets.length > 1 || selectedMenu !== "Text"}
            keepRatio={false}
            rotatable={true}
            snappable={true}
            snapGap={false}
            roundable={true}
            verticalGuidelines={verticalGuidelines}
            horizontalGuidelines={horizontalGuidelines}
            onDrag={({ target, left, top }) => {
                onDrag(target as HTMLElement, left, top);
            }}
            onRenderStart={(e) => {
                const targetId = getId(e.target);
                console.log(`Start rendering ${targetId}`);
            }}
            onRenderEnd={(e) => {
                const targetId = getId(e.target);
                console.log(`End rendering ${targetId}`);
            }}
        />
    );
};

export default MoveableManager;
