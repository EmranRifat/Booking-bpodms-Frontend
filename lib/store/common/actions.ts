"use server"


interface Identifiable {
    id: string | number;
}

/**
 * Converts an array of objects with 'id' properties into a map indexed by these IDs.
 * @param array Array of objects that must have an 'id' property.
 * @returns An object map where keys are the 'id' of the objects.
 */

export async function arrayToObjectMap<T extends Identifiable>(array: T[]): Promise<Record<string, T>> {
    return array.reduce((acc: Record<string, T>, item: T) => {
        acc[item.id.toString()] = item;
        return acc;
    }, {});
}
