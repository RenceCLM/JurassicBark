// Fetch pets from ourAnimals.php and render dynamically
let allPets = [];

document.addEventListener('DOMContentLoaded', () => {
	const petsList = document.getElementById('petsList');
	const searchBar = document.querySelector('.searchBar');
	let searchInput = searchBar.querySelector('input');
	if (!searchInput) {
		searchInput = document.createElement('input');
		searchInput.type = 'text';
		searchInput.placeholder = 'Search pets...';
		searchInput.style = 'border:none;outline:none;background:transparent;width:90%;font-size:1.1em;padding:0.5em;';
		searchBar.appendChild(searchInput);
	}

	const normalizePetsPayload = (data) => {
		if (Array.isArray(data)) return data;
		if (data && data.success && Array.isArray(data.pets)) return data.pets;
		return null;
	};

	const getFallbackPets = () => ([
		{
			petId: 1,
			name: 'Bark Twain',
			type: 'Dog',
			breed: 'Beagle',
			age: 2,
			price: 15000,
			details: '{"gender":"Male"}',
			imageDirectory: 'images/homeImages/petPics/Bark-Twaine-BEAGLE 1.webp'
		},
		{
			petId: 2,
			name: 'Andarna',
			type: 'Small Animal',
			breed: 'Guinea Pig',
			age: 1,
			price: 2500,
			details: '{"gender":"Male"}',
			imageDirectory: 'images/homeImages/petPics/Andarna-GUINEA_PIG 1.webp'
		},
		{
			petId: 3,
			name: 'Gizmo',
			type: 'Dog',
			breed: 'Papillon',
			age: 1,
			price: 18000,
			details: '{"gender":"Male"}',
			imageDirectory: 'images/homeImages/petPics/Gizmo-PAPILLON 1.webp'
		}
	]);

	const loadPets = async () => {
		try {
			let response = await fetch('api/get-all-pets.php');
			if (!response.ok) throw new Error(`api/get-all-pets.php returned ${response.status}`);
			let data = await response.json();
			let pets = normalizePetsPayload(data);

			if (!pets) {
				response = await fetch('ourAnimals.php?json=1');
				if (!response.ok) throw new Error(`ourAnimals.php?json=1 returned ${response.status}`);
				data = await response.json();
				pets = normalizePetsPayload(data);
			}

			if (!pets) {
				throw new Error('Pets payload is invalid');
			}

			allPets = pets;
			renderPets(pets);
		} catch (err) {
			console.error('Failed to load pets:', err);
			const fallbackPets = getFallbackPets();
			allPets = fallbackPets;
			renderPets(fallbackPets);
		}
	};

	loadPets();

	searchInput.addEventListener('input', (e) => {
		const query = e.target.value.trim().toLowerCase();
		if (!query) {
			renderPets(allPets);
			return;
		}
		const filtered = allPets.filter(pet => {
			let details = {};
			if (pet.details) {
				try { details = JSON.parse(pet.details); } catch {}
			}
			const gender = details.gender || '';
			const text = [pet.name, pet.type, pet.breed, gender, pet.age, pet.price, pet.imageDirectory]
				.map(x => String(x).toLowerCase()).join(' ');
			return text.includes(query);
		});
		renderPets(filtered);
	});

	function renderPets(pets) {
		petsList.innerHTML = '';
		pets.forEach(pet => {
			let details = {};
			if (pet.details) {
				try { details = JSON.parse(pet.details); } catch {}
			}
			const gender = details.gender || 'Unknown';
			const ageText = pet.age > 1 ? `${pet.age} yrs. old` : `${pet.age} yr. old`;
			const petCard = document.createElement('div');
			petCard.className = 'petCard';
			petCard.innerHTML = `
				<div class="petCardBg"></div>
				<div class="petPicCon">
					<img src="${pet.imageDirectory}" alt="${pet.name}">
				</div>
				<div class="petDetails">
					<p class="petName">${pet.name}</p>
					<p class="petGender">${gender}</p>
					<p class="petType">${pet.breed}, ${ageText}</p>
				</div>
				<div class="buttons">
					<img class="heartBtn" src="images/ourAnimalsImages/heart icon.svg" alt="">
					<a href="petDetails.html">
						<div class="knowMoreBtn"><p>Know More</p></div>
					</a>
				</div>
			`;
			// Heart button functionality
			const heartBtn = petCard.querySelector('.heartBtn');
			if (heartBtn) {
				heartBtn.addEventListener('click', (e) => {
					e.preventDefault();
					e.stopPropagation();
					toggleLike(pet, heartBtn);
				});
				// Check if pet is already liked
				checkIfLiked(pet, heartBtn);
			}
			// Know More button click
			const knowMoreBtn = petCard.querySelector('.knowMoreBtn');
			if (knowMoreBtn) {
				knowMoreBtn.addEventListener('click', (e) => {
					e.preventDefault();
					localStorage.setItem('petID', pet.petId || pet.petID || pet.petID);
					window.location.href = 'petDetails.html';
				});
			}
			petsList.appendChild(petCard);
		});
	}

	function getUserId() {
		let username = localStorage.getItem('username');
		let userId = localStorage.getItem('userId');
		console.log('==== getUserId ====');
		console.log('username from localStorage:', username);
		console.log('userId from localStorage:', userId);
		
		// Check for jurassicBark_user JSON
		if (!username || !userId) {
			const jurassicBarkUser = localStorage.getItem('jurassicBark_user');
			console.log('jurassicBark_user found:', !!jurassicBarkUser);
			if (jurassicBarkUser) {
				try {
					const user = JSON.parse(jurassicBarkUser);
					console.log('Parsed jurassicBark_user:', user);
					username = user.username;
					userId = user.userId;
					console.log('✅ Resolved from jurassicBark_user - username:', username, 'userId:', userId);
				} catch (e) {
					console.error('❌ Failed to parse jurassicBark_user:', e);
				}
			}
		}
		
		console.log('Final result - username:', username, 'userId:', userId);
		return { username, userId: parseInt(userId) || 0 };
	}

	function checkIfLiked(pet, heartBtn) {
		const { username, userId } = getUserId();
		console.log('==== checkIfLiked ====');
		console.log('pet:', pet);
		console.log('userId:', userId);
		console.log('username:', username);
		if (!userId && !username) {
			console.log('❌ No userId or username found, returning early');
			return;
		}
		
		const petId = pet.petId || pet.petID;
		console.log('petId for check:', petId);
		const params = new URLSearchParams({
			action: 'check',
			petId: petId,
			...(userId && { userId: userId }),
			...(username && !userId && { username: username })
		});
		console.log('Fetching:', 'api/manage-liked-pet.php?' + params);
		fetch('api/manage-liked-pet.php?' + params)
			.then(res => {
				console.log('Response status:', res.status);
				return res.json();
			})
			.then(data => {
				console.log('Response data:', data);
				if (data.liked) {
					console.log('✅ Pet is liked, adding class');
					heartBtn.classList.add('liked');
					heartBtn.classList.remove('unliked');
				} else {
					console.log('❌ Pet is not liked');
				}
			})
			.catch(err => {
				console.error('❌ Error checking if liked:', err);
			});
	}

	function toggleLike(pet, heartBtn) {
		const { username, userId } = getUserId();
		console.log('==== toggleLike ====');
		console.log('pet:', pet);
		console.log('userId:', userId);
		console.log('username:', username);
		
		if (!userId && !username) {
			console.error('❌ No userId or username found! Alert: Please log in');
			alert('Please log in to like pets.');
			return;
		}

		const isLiked = heartBtn.classList.contains('liked');
		const action = isLiked ? 'remove' : 'add';
		
		const petId = pet.petId || pet.petID;
		console.log('petId:', petId);
		console.log('isLiked (has class):', isLiked);
		console.log('action:', action);
		
		const params = new URLSearchParams({
			action: action,
			petId: petId,
			...(userId && { userId: userId }),
			...(username && !userId && { username: username })
		});

		console.log('Fetching:', 'api/manage-liked-pet.php?' + params);
		fetch('api/manage-liked-pet.php?' + params)
			.then(res => {
				console.log('Response status:', res.status);
				console.log('Response headers:', res.headers);
				return res.text();
			})
			.then(text => {
				console.log('Raw response text:', text);
				try {
					const data = JSON.parse(text);
					console.log('Response data:', data);
					if (data.success) {
						console.log('✅ Successfully toggled like');
						heartBtn.classList.remove('liked', 'unliked');
						if (data.liked) {
							console.log('Adding liked class');
							heartBtn.classList.add('liked');
						} else {
							console.log('Adding unliked class');
							heartBtn.classList.add('unliked');
						}
					} else {
						console.error('❌ Server returned success=false:', data);
					}
				} catch (e) {
					console.error('❌ Failed to parse JSON:', e);
					console.error('Raw text was:', text);
				}
			})
			.catch(err => console.error('❌ Error toggling like:', err));
	}
});
