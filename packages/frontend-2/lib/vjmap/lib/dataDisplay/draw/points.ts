import { markerButtons} from './points/marker'
import { symbolButtons} from './points/symbol'
import { textButtons } from './points/text'
import { animateMarkerButtons } from './points/animateMarker'

export const usePoints = () => {
    return {
        pointButtons: [
            ...markerButtons,
            ...symbolButtons,
            ...textButtons,
            ...animateMarkerButtons
        ]
    }
}