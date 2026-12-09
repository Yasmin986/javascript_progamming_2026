//Functions

function describeCountry(country, population, capitalCity) {
    return (`${country} has ${population} million people and its capital city is ${capitalCity}.`)
}

const germany = describeCountry("Germany", 83.5, "Berlin");
const japan = describeCountry("Japan", 14.2, "Tokyo");
const canada = describeCountry("Canada", 42.2, "Ottawa");

console.log(germany)
console.log(japan)
console.log(canada)

// Function Declarations vs. Expressions

let worldPopulation = 7900
function percentageOfWorld1(population) {
    return (population / 7900) * 100;
}

const percentageOfWolrd2 = function (population) {
    return (population / 7900) * 100;
}


const canadaPopulation = percentageOfWolrd2(42);
console.log(canadaPopulation)


//Arrow Functions

const percentageOfWorld3 = population => (population / 7900) * 100;
const japanPopulation = percentageOfWorld3(42)
console.log(japanPopulation)

// Functions Calling Other Functions﻿

const describePopulation = (country, population) => {
    const percentage = percentageOfWorld1(population)
    const desc = `${country} has ${population} million people, which is ${(percentage.toFixed(1))}% of the world`;
    return desc
}

const germany1 = describePopulation("Germany", 1441);
const japan1 = describePopulation("Japan", 14.2);
const canada1 = describePopulation("Canada", 42.2);

console.log(germany1)
console.log(japan1)
console.log(canada1)

// Arrays

const populations = [1441, 18.5, 12, 43.6]
console.log(populations.length === 4)

let percentages = [
    percentageOfWorld1(populations[0]),
    percentageOfWorld1(populations[1]),
    percentageOfWorld1(populations[2]),
    percentageOfWorld1(populations[3])
]
console.log(percentages)

// Array operations

let neighbours = ['Afganistan', 'Nepal', 'Bhutan', 'New Zealand']

neighbours.push("Utopia");
console.log(neighbours)
neighbours.pop()
console.log(neighbours)

if (!neighbours.includes("Germany")) {
    console.log('Probably not a central european country :D')
}

console.log(neighbours.indexOf("Nepal"))
neighbours[1] = "Japan"
console.log(neighbours)

neighbours[neighbours.indexOf("Utopia")] = "Myanmar"
console.log(neighbours)

