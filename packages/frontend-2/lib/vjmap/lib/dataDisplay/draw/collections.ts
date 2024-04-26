import { featuresButtons } from './collections/features'
import { threeButtons } from './collections/three'
export const useCollections = () => {
    return {
        collButtons: [
           ...featuresButtons,
           ...threeButtons,
        ]
    }
}