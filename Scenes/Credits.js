const creditsScene = () => {
    new MenuScreen({
        title: 'credits',
        texts: [
            'Teshpop - developer',
            'Fell by Studio Meow Meow (CC BY)',
            'https://thricedotted.itch.io/looptober-2021-variety-pack',
        ],
        buttons: [
            { label: 'Menu', onPress: () => RequestScene("menu") },
        ],
        onBack: () => RequestScene("menu"),
    });
}
