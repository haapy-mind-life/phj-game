import { isDuoId, type RobotSpecies } from "@/game/robot/robot-catalog";
import type { RobotForm } from "@/game/robot/robot-forms";
import { BlueCabiArt, GoldenKaldkeiteArt } from "./PreviewRobotArt";
import { LegendaryRobotArt } from "./LegendaryRobotArt";
import { ROSTER_ART_IDS } from "./robot-art-kit";
import { RobotRosterArt } from "./RobotRosterArt";
import { RocketDuoArt } from "./RocketDuoArt";
import { RobotSpeciesArt } from "./RobotSpeciesArt";
import { TraxArt } from "./TraxArt";

/**
 * One robot picture for every place it appears — watch card, watch screen, world actor and
 * army — so the card always looks like the robot that comes out (RW-02).
 */
export function RobotPortrait({
  robot,
  grade = 0,
  moving = false,
  weaponOut = false,
  size = 96,
  label = robot.name,
  form = "robot",
  changing = false,
  facing = -1,
}: {
  robot: RobotSpecies;
  grade?: number;
  moving?: boolean;
  weaponOut?: boolean;
  size?: number;
  label?: string;
  /** Tira's egg, Emblus's ambulance or a rocket's car, and the moment in between. */
  form?: RobotForm;
  changing?: boolean;
  /** Side-view art turns to face the way it walks (+1 is right). */
  facing?: number;
}) {
  if (robot.id === "rb-bluecabi") return <BlueCabiArt size={size} label={label} />;
  if (robot.id === "rb-golden-kaldkeite") return <GoldenKaldkeiteArt size={size} label={label} />;
  if (robot.id === "rb-trax")
    return (
      <TraxArt grade={grade} moving={moving} weaponOut={weaponOut} size={size} label={label} />
    );
  return robot.legendary ? (
    <LegendaryRobotArt
      legend={robot.legendary}
      grade={grade}
      moving={moving}
      weaponOut={weaponOut}
      size={size * 1.1}
      label={label}
    />
  ) : isDuoId(robot.id) ? (
    <RocketDuoArt
      id={robot.id}
      grade={grade}
      moving={moving}
      weaponOut={weaponOut}
      size={size}
      label={label}
      form={form === "car" ? "car" : "robot"}
      changing={changing}
      facing={facing}
    />
  ) : ROSTER_ART_IDS.has(robot.id) ? (
    <RobotRosterArt
      id={robot.id}
      grade={grade}
      moving={moving}
      weaponOut={weaponOut}
      size={size}
      label={label}
      form={form}
      changing={changing}
      facing={facing}
    />
  ) : (
    <RobotSpeciesArt
      robot={robot}
      grade={grade}
      moving={moving}
      weaponOut={weaponOut}
      size={size}
      label={label}
    />
  );
}
