const height = document.querySelector(".inputheight");
const weight = document.querySelector(".inputweight");
const btn = document.querySelector(".btn");

btn.addEventListener("click", function () {
    const h = height.value;
    const w = weight.value;
    const bmi = w / ((h / 100) ** 2);
    alert(`Your BMI is ${bmi.toFixed(2)}`);
    if(bmi < 18.5){
        alert("You are underweight");
    } else if(bmi >= 18.5 && bmi < 25){
        alert("You are normal weight");
    } else if(bmi >= 25 && bmi < 30){
        alert("You are overweight");
    } else {
        alert("You are obese");
    }
    results.innerHTML = `Your BMI is ${bmi.toFixed(2)}`;
});