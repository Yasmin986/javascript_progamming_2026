// count vowels in a string

let name = "shagufta";

const countVowels = str => {
    let vowelCount = 0;
    var string = str.toString().toLowerCase();

    for (let i = 0; i <= string.length; i++) {

        if (string.charAt(i) === 'a' || string.charAt(i) === 'e' || string.charAt(i) == 'i' || string.charAt(i) == 'o' || string.charAt(i) == 'u') {
            vowelCount++;
        }
    }
    return vowelCount;

}

console.log(countVowels("shag523uft56a"))